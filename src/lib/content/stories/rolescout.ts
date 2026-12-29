import type { Story } from "../schema";

// Checked against the rolescout repository. Its history starts in December 2026 with a full
// baseline, so nothing here says when the work began.
export const rolescout: Story = {
  headline: "A job search that runs on a schedule and shows how it decided",
  year: "2026",
  screenshots: "dummy",
  facts: [
    { id: "fact-1", label: "Role", value: "Solo build, design to deploy" },
    { id: "fact-2", label: "Based on", value: "ai-job-search, open source" },
    { id: "fact-3", label: "Agents", value: "Ten, each with one job" },
    { id: "fact-4", label: "Status", value: "Live, invite only" },
  ],
  sections: [
    {
      id: "glance",
      kind: "stats",
      label: "At a glance",
      title: "At a glance",
      items: [
        { id: "stat-1", value: "10", label: "agents, from sorting jobs to reviewing the CV" },
        { id: "stat-2", value: "4", label: "scores behind every match" },
        { id: "stat-3", value: "3", label: "passes on each application: draft, review, revise" },
        { id: "stat-4", value: "1", label: "database for data, vectors and workflow state" },
      ],
      note: "",
    },
    {
      id: "challenge",
      kind: "text",
      label: "The challenge",
      title: "Most of a job search is sorting",
      body: [
        "You check the same boards every day and read postings that turn out to be the wrong city or the wrong level. Then you rewrite your CV for the few that fit, with less energy left than those applications deserve.",
        "I wanted software to do the sorting and prepare a first draft. It couldn’t make things up, because an invented skill on a CV does more harm than a slow search. I also wanted to see why it chose each job.",
      ].join("\n\n"),
    },
    {
      id: "origin",
      kind: "text",
      label: "Where it started",
      title: "A rebuild of an open-source project",
      body: [
        "The original is ai-job-search, by Mads Lorentzen and its contributors. It runs on your own machine inside Claude Code. I ported its duplicate check, its scoring rules and its guard against tricks hidden in job postings.",
        "I wanted the same care in something that runs by itself and that other people can sign in to. So I built the web app, the server, the scheduled workflows, the email and the assistant around those ideas.",
      ].join("\n\n"),
    },
    {
      id: "build",
      kind: "parts",
      label: "What I built",
      title: "From a schedule to a finished application",
      intro: "You fill in a profile and pick a time. These are the parts that take it from there.",
      items: [
        {
          id: "part-1",
          title: "It searches on your schedule",
          body: [
            "At your start time, in your own timezone, RoleScout looks for new postings on the boards you turned on, and on company career pages if you add them. It skips anything it has seen before and any company you blocked.",
            "You see the whole day as a flow chart: search, rank, find contacts, prepare drafts. Each step has its own switch, and you can run one on its own.",
          ].join("\n\n"),
        },
        {
          id: "part-2",
          title: "It ranks in stages, cheapest first",
          body: [
            "Jobs far from your profile can be dropped by comparing embeddings, before any ranking model is called. A quick check then sorts the rest into high, medium and low, and low ones stop there.",
            "What’s left is scored on technical fit, experience, working style and career direction. The model gives the four scores. Plain code combines them, and rules out jobs that fail on location, language or one of your deal-breakers.",
          ].join("\n\n"),
        },
        {
          id: "part-3",
          title: "It drafts, reviews and revises",
          body: [
            "One agent writes the CV and cover letter for the job. A second reads them as a hiring manager would and sends back edits. A third applies them and cuts anything that runs past the page limit.",
            "Code then checks the CV against your profile. Jobs, degrees and certifications that aren’t in the profile are taken out, whatever the model wrote. The PDF is read back to confirm that an applicant tracking system can read it.",
          ].join("\n\n"),
        },
        {
          id: "part-4",
          title: "It helps you reach a person",
          body: [
            "RoleScout looks for a recruiter, a hiring manager or someone on the team, and keeps the page where it found them. It writes the email, and you can edit it before it goes out from your own Gmail or mail server.",
            "Sending on a schedule is off until you turn it on. If you ask for follow-ups, they’re drafted a few days later, and with Gmail connected they stop when a reply arrives.",
          ].join("\n\n"),
        },
        {
          id: "part-5",
          title: "You can talk to it",
          body: [
            "The assistant can rank a job you found yourself, take it through to an application, or change your settings. Anything that matters, like sending an email or deleting an application, comes back as a card that only you can confirm.",
            "You can bring your own AI keys and choose a different model for each step.",
          ].join("\n\n"),
        },
        {
          id: "part-6",
          title: "Every run can be read back",
          body: "Agent messages and tool calls are saved as they happen. Open a run and you can read what the agent was given, what it looked up and what it answered. It’s how I debug it, and how you can check a score you don’t agree with.",
        },
      ],
    },
    {
      id: "decisions",
      kind: "decisions",
      label: "Decisions",
      title: "Three choices that shaped it",
      items: [
        {
          id: "decision-1",
          title: "Keep the final decision in code",
          body: "Agents hand their answer back through one tool, and its shape is checked before anything is saved. The final score, the rule-outs and the CV check are ordinary code, so they can be tested.",
          cost: "A job worth a look can be ruled out because it breaks one rule.",
        },
        {
          id: "decision-2",
          title: "Treat every posting as untrusted",
          body: "A job posting is text from a stranger that ends up in front of an agent. This guard comes from ai-job-search, and I kept it in front of every posting. Hidden text and invisible characters are removed, lines that read like instructions are flagged, and agents are told to treat it all as data.",
          cost: "It flags rather than blocks, so it lowers the risk and doesn’t remove it.",
        },
        {
          id: "decision-3",
          title: "Make every stage a saved step",
          body: "A run makes many slow calls to services that can fail. Each stage is stored in PostgreSQL as it finishes, so a restart carries on from there, and one failed search doesn’t end the run.",
          cost: "Every stage has to be safe to run twice, which takes more care than a plain script.",
        },
      ],
    },
    {
      id: "stack",
      kind: "stack",
      label: "Under the hood",
      title: "What it runs on",
      lead: "It’s TypeScript from the database to the browser, and the client calls the server with typed requests. The jobs, the vectors and the workflow state all live in PostgreSQL, so there’s no separate queue or vector database to run.",
      groups: [
        {
          id: "group-1",
          label: "App",
          items: ["React", "Vite", "TanStack Router", "TanStack Query", "Tailwind CSS", "React Flow", "Tiptap"],
        },
        {
          id: "group-2",
          label: "Server",
          items: ["Bun", "Hono", "Workflow SDK", "Croner", "Better Auth", "Playwright", "React PDF"],
        },
        { id: "group-3", label: "Data & infra", items: ["PostgreSQL", "pgvector", "Drizzle", "Docker", "Traefik"] },
        { id: "group-4", label: "AI", items: ["Pi", "OpenRouter", "OpenCode", "Exa"] },
      ],
    },
  ],
};
